'use client'

import { forwardRef, useImperativeHandle } from 'react'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useModeloNegocioWizardStore } from '../store/wizard.store'
import { StepFooter, StepHeader, type StepHandle } from './step-shell'

interface PropuestaStepProps {
  onNext: () => void
  onPrevious: () => void
}

interface PropuestaFormValues {
  propuestaValor: string
  portafolio: { value: string; imagen: string | null }[]
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const maxSide = 400
        let { width, height } = img
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width)
            width = maxSide
          } else {
            width = Math.round((width * maxSide) / height)
            height = maxSide
          }
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('No se pudo procesar la imagen'))
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        let dataUrl = canvas.toDataURL('image/jpeg', 0.72)
        if (dataUrl.length > 58000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.5)
        }
        resolve(dataUrl)
      }
      img.onerror = () => reject(new Error('Imagen inválida'))
      img.src = String(reader.result)
    }
    reader.onerror = () => reject(new Error('Error leyendo el archivo'))
    reader.readAsDataURL(file)
  })
}

export const PropuestaStep = forwardRef<StepHandle, PropuestaStepProps>(
  function PropuestaStep({ onNext, onPrevious }, ref) {
    const updatePropuesta = useModeloNegocioWizardStore(
      (state) => state.updatePropuesta
    )

    const stored = useModeloNegocioWizardStore.getState().formData.propuesta
    const { control, handleSubmit, getValues, setValue, watch } =
      useForm<PropuestaFormValues>({
        defaultValues: {
          propuestaValor: stored.propuestaValor,
          portafolio: stored.portafolio.length
            ? stored.portafolio.map((value, idx) => ({
                value,
                imagen: stored.portafolioImagenes?.[idx] ?? null,
              }))
            : [{ value: '', imagen: null }],
        },
      })
    const { fields, append, remove } = useFieldArray({
      control,
      name: 'portafolio',
    })
    const watchedPortafolio = watch('portafolio')

    function toStoreShape(data: PropuestaFormValues) {
      const valid = data.portafolio.filter((item) => item.value.trim() !== '')
      return {
        propuestaValor: data.propuestaValor,
        portafolio: valid.map((item) => item.value),
        portafolioImagenes: valid.map((item) => item.imagen ?? null),
      }
    }

    async function handleImageChange(
      index: number,
      event: React.ChangeEvent<HTMLInputElement>
    ) {
      const file = event.target.files?.[0]
      if (!file) return
      if (!file.type.startsWith('image/')) {
        toast.error('Selecciona un archivo de imagen válido')
        return
      }
      try {
        const dataUrl = await compressImageToDataUrl(file)
        setValue(`portafolio.${index}.imagen`, dataUrl, { shouldDirty: true })
      } catch {
        toast.error('No se pudo procesar la imagen seleccionada')
      } finally {
        event.target.value = ''
      }
    }

    useImperativeHandle(ref, () => ({
      saveDraft: () => updatePropuesta(toStoreShape(getValues())),
    }))

    function onSubmit(data: PropuestaFormValues) {
      updatePropuesta(toStoreShape(data))
      onNext()
    }

    function onSaveDraft() {
      updatePropuesta(toStoreShape(getValues()))
      toast.success('Borrador guardado')
    }

    return (
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <StepHeader
          title="Propuesta de valor"
          subtitle="Qué hace única a la oferta y el portafolio de productos."
        />

        <Controller
          name="propuestaValor"
          control={control}
          rules={{ required: 'La propuesta de valor es obligatoria' }}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                Descripción de la propuesta de valor *
              </FieldLabel>
              <Textarea {...field} id={field.name} rows={6} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Field>
          <FieldLabel>Portafolio de productos (con imagen opcional)</FieldLabel>
          <div className="space-y-3">
            {fields.map((item, index) => {
              const previewImg = watchedPortafolio?.[index]?.imagen
              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/20 p-2.5"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-semibold text-primary">
                    {index + 1}
                  </span>
                  <Controller
                    name={`portafolio.${index}.value`}
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        placeholder="Nombre del producto o servicio"
                        className="min-w-[200px] flex-1"
                      />
                    )}
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium hover:bg-muted">
                    <span>{previewImg ? 'Cambiar foto' : 'Subir foto'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageChange(index, e)}
                    />
                  </label>
                  {previewImg ? (
                    <div className="flex items-center gap-1.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewImg}
                        alt={`Producto ${index + 1}`}
                        className="size-9 rounded border object-cover"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs text-muted-foreground"
                        onClick={() =>
                          setValue(`portafolio.${index}.imagen`, null)
                        }
                      >
                        Quitar
                      </Button>
                    </div>
                  ) : null}
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => remove(index)}
                  >
                    ×
                  </Button>
                </div>
              )
            })}
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => append({ value: '', imagen: null })}
          >
            + Agregar producto
          </Button>
        </Field>

        <StepFooter onPrevious={onPrevious} onSaveDraft={onSaveDraft} />
      </form>
    )
  }
)
